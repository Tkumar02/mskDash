import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map } from 'rxjs';
import {
  Firestore,
  collection,
  collectionData
} from '@angular/fire/firestore';
import {
  HeadlineStats,
  HistoricalTrend,
  SourceDistribution,
  AbcPathwayStats,
  PmiHospitalStats,
  Member,
  Hospital,
  PathwayDrilldown,
  ClaimSource,
  ClaimDestination
} from '../models/dashboard.models';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private firestore: Firestore = inject(Firestore);

  // BehaviorSubjects to cache data
  private patientsSubject = new BehaviorSubject<Member[]>([]);
  private distributionsSubject = new BehaviorSubject<SourceDistribution[]>([]);
  private trendsSubject = new BehaviorSubject<HistoricalTrend[]>([]);

  constructor() {
    this.initSubscriptions();
  }

  private initSubscriptions(): void {
    collectionData(collection(this.firestore, 'patients')).subscribe(p => this.patientsSubject.next(p as Member[]));
    collectionData(collection(this.firestore, 'sourceDistributions')).subscribe(d => this.distributionsSubject.next(d as SourceDistribution[]));
    collectionData(collection(this.firestore, 'historicalTrends')).subscribe(t => this.trendsSubject.next(t as HistoricalTrend[]));
  }

  // DYNAMIC HEADLINE STATS: Strictly derived from the real-time patients array
  getHeadlineStats(): Observable<HeadlineStats | null> {
    return this.patientsSubject.asObservable().pipe(
      map(patients => {
        if (!patients || patients.length === 0) return null;
        
        const openPatients = patients.filter(p => p.claim === 'open');
        
        return {
          totalOpenClaims: openPatients.length,
          abcPathwayCount: openPatients.filter(p => p.pathway === 'ABC').length,
          pmiPathwayCount: openPatients.filter(p => p.pathway === 'PMI').length,
          awaitingPreAuthNew: openPatients.filter(p => p.awaiting === 'preauth-new').length,
          awaitingPreAuthExisting: openPatients.filter(p => p.awaiting === 'preauth-existing').length
        };
      })
    );
  }

  getHistoricalTrends(): Observable<HistoricalTrend[]> {
    return this.trendsSubject.asObservable();
  }

  getSourceDistributions(): Observable<SourceDistribution[]> {
    return this.distributionsSubject.asObservable();
  }

  getAllPatients(): Observable<Member[]> {
    return this.patientsSubject.asObservable();
  }

  getClosedClaims(): Observable<Member[]> {
    return this.getAllPatients().pipe(
      map(patients => patients
        .filter(p => p.claim === 'closed')
        .sort((a, b) => this.compareDateDesc(a.closedDate, b.closedDate))
      )
    );
  }

  getAbcPathwayData(): Observable<AbcPathwayStats> {
    return this.getAllPatients().pipe(
      map(patients => {
        const abcPatients = patients.filter(p => p.pathway === 'ABC' && p.claim === 'open');
        
        const calculateDrilldown = (currentStatus: string, label1: string, term1: string, label2: string, term2: string): PathwayDrilldown => {
          const cohort = abcPatients.filter(p => p.awaiting === currentStatus);
          
          let s1Only = 0;
          let s2Only = 0;
          let both = 0;
          let neither = 0;

          cohort.forEach(p => {
            const has1 = this.hasTreatment(p, term1);
            const has2 = this.hasTreatment(p, term2);

            if (has1 && has2) both++;
            else if (has1) s1Only++;
            else if (has2) s2Only++;
            else neither++;
          });
          
          return {
            segment1Label: label1 + ' only',
            segment1Count: s1Only,
            segment2Label: label2 + ' only',
            segment2Count: s2Only,
            segment3Label: 'Both',
            segment3Count: both,
            noneLabel: 'Neither',
            noneCount: neither
          };
        };

        return {
          awaitingTriage: abcPatients.filter(p => p.awaiting === 'consultation').length, 
          awaitingPhysio: abcPatients.filter(p => p.awaiting === 'physio').length,
          awaitingConsultation: abcPatients.filter(p => p.awaiting === 'consultation').length,
          awaitingDiagnostic: abcPatients.filter(p => p.awaiting === 'diagnostic').length,
          triageWaitStats: { lessThanOneDay: 0, oneToTwoDays: 0, moreThanTwoDays: 0 },
          physioDrilldown: calculateDrilldown('physio', 'Consultation', 'consult', 'Diagnostic', 'diag'),
          consultationDrilldown: calculateDrilldown('consultation', 'Physio', 'physio', 'Diagnostic', 'diag'),
          diagnosticDrilldown: calculateDrilldown('diagnostic', 'Physio', 'physio', 'Consultation', 'consult'),
          completedLastDays: this.getAbcCompletedWindows(patients)
        } as AbcPathwayStats;
      })
    );
  }

  getPmiHospitalStats(): Observable<PmiHospitalStats> {
    return this.getAllPatients().pipe(
      map(patients => {
        const pmiPatients = this.getOpenPatients(patients).filter(p => p.pathway === 'PMI');
        return {
          awaitingInitialConsultation: pmiPatients.filter(p => p.awaiting === 'consultation').length,
          awaitingDiagnostic: pmiPatients.filter(p => p.awaiting === 'diagnostic').length,
          awaitingProcedure: pmiPatients.filter(p => p.awaiting === 'procedure').length,
          awaitingFollowUp: pmiPatients.filter(p => p.awaiting === 'followup').length
        };
      })
    );
  }

  getHospitals(): Observable<Hospital[]> {
    return this.getAllPatients().pipe(
      map(patients => {
        const pmiPatients = patients.filter(p => p.pathway === 'PMI' && p.claim === 'open');
        const hospitalMap: { [name: string]: Member[] } = {};
        pmiPatients.forEach(p => {
          if (p.hospital) {
            if (!hospitalMap[p.hospital]) hospitalMap[p.hospital] = [];
            hospitalMap[p.hospital].push(p);
          }
        });

        return Object.entries(hospitalMap).map(([name, members]) => {
          const total = members.length;
          const nonCompliant = members.filter(m => !m.pathwayMetrics.isCompliantPath).length;
          
          return {
            id: name.replace(/\s+/g, '-').toLowerCase(),
            name,
            members,
            totalMembers: total,
            nonCompliantPercentage: total ? Math.round((nonCompliant / total) * 100) : 0,
            dataOutstandingPercentage: 10,
            awaitingInTolerance: members.filter(m => m.awaiting === 'consultation' && m.pathwayMetrics.daysOnWaitlist < 30).length,
            awaitingOutTolerance: members.filter(m => m.awaiting === 'consultation' && m.pathwayMetrics.daysOnWaitlist >= 30).length,
            awaitingProcedure: members.filter(m => m.awaiting === 'procedure').length,
            awaitingDiagnostic: members.filter(m => m.awaiting === 'diagnostic').length,
            awaitingFollowUp: members.filter(m => m.awaiting === 'followup').length
          };
        });
      })
    );
  }

  searchPatients(memberNo: string, claimNo: string): Observable<Member[]> {
    return this.getAllPatients().pipe(
      map(patients => patients.filter(p => 
        p.memberNumber.toLowerCase() === memberNo.toLowerCase() && 
        p.claimNumber.toLowerCase() === claimNo.toLowerCase()
      ))
    );
  }

  private getOpenPatients(patients: Member[]): Member[] {
    return patients.filter(p => p.claim === 'open');
  }

  private hasTreatment(patient: Member, search: string): boolean {
    const s = search.toLowerCase();
    return patient.treatmentHistory.some(t => {
      const treatment = t.treatment.toLowerCase();
      if (s === 'physio') return treatment.includes('physio') || treatment.includes('rehab') || treatment.includes('exercise');
      if (s === 'consult') return treatment.includes('consult') || treatment.includes('specialist') || treatment.includes('review');
      if (s === 'diag') return treatment.includes('diag') || treatment.includes('mri') || treatment.includes('ct') || treatment.includes('scan') || treatment.includes('x-ray');
      return treatment.includes(s);
    });
  }

  private daysAgo(days: number): Date {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - days);
    return date;
  }

  private dateWithinWindow(value: string | null | undefined, start: Date): boolean {
    if (!value) return false;
    return new Date(value) >= start;
  }

  private compareDateDesc(a: string | null | undefined, b: string | null | undefined): number {
    return new Date(b || 0).getTime() - new Date(a || 0).getTime();
  }

  private getAbcCompletedWindows(patients: Member[]): AbcPathwayStats['completedLastDays'] {
    const abcClosed = patients.filter(p => p.pathway === 'ABC' && p.claim === 'closed');

    return [7, 30, 90].map(days => {
      const start = this.daysAgo(days);
      const cohort = abcClosed.filter(p => this.dateWithinWindow(p.closedDate, start));

      return {
        days,
        physio: cohort.filter(p => this.hasTreatment(p, 'physio')).length,
        consultation: cohort.filter(p => this.hasTreatment(p, 'consult')).length,
        triage: cohort.filter(p => this.dateWithinWindow(p.pathwayMetrics.triageDate, start)).length,
        diagnostics: cohort.filter(p => this.hasTreatment(p, 'diag')).length,
        referredToPmi: cohort.filter(p => p.referralIntoPMI).length
      };
    });
  }
}
