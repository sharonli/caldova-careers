import { describe, it, expect } from 'vitest';
import {
    filterJobs,
    filterJobsByDepartment,
    filterJobsByLocation,
    formatPostedDate,
    getUniqueDepartments,
    getUniqueLocations,
    sortByNewest,
} from './jobs';
import type { Job } from '../types/job';

function makeJob(
    slug: string,
    postedDate: string,
    department = 'Technology',
    location = 'Remote',
): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department,
        location,
        type: 'Full-time',
        remote: true,
        postedDate,
        summary: 'A role.',
    };
}

describe('sortByNewest', () => {
    it('orders jobs by posted date, newest first', () => {
        const jobs = [
            makeJob('a', '2027-01-01'),
            makeJob('b', '2027-03-15'),
            makeJob('c', '2027-02-10'),
        ];
        expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
    });

    it('does not mutate the input array', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
        const original = jobs.map((j) => j.slug);
        sortByNewest(jobs);
        expect(jobs.map((j) => j.slug)).toEqual(original);
    });
});

describe('formatPostedDate', () => {
    it('formats an ISO date as a readable string', () => {
        expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});

describe('job filters', () => {
    const jobs = [
        makeJob('frontend', '2027-03-15', 'Technology', 'Remote'),
        makeJob('finance', '2027-02-10', 'Finance', 'New York'),
        makeJob('research', '2027-01-05', 'Research', 'Boston'),
    ];

    it('filters by department independently', () => {
        expect(
            filterJobsByDepartment(jobs, 'Technology').map((job) => job.slug),
        ).toEqual(['frontend']);
        expect(filterJobsByDepartment(jobs, '').map((job) => job.slug))
            .toEqual(['frontend', 'finance', 'research']);
    });

    it('filters by location independently', () => {
        expect(
            filterJobsByLocation(jobs, 'Boston').map((job) => job.slug),
        ).toEqual(['research']);
        expect(filterJobsByLocation(jobs, '').map((job) => job.slug))
            .toEqual(['frontend', 'finance', 'research']);
    });

    it('combines department and location with OR semantics', () => {
        expect(
            filterJobs(jobs, {
                department: 'Technology',
                location: 'New York',
            }).map((job) => job.slug),
        ).toEqual(['frontend', 'finance']);
    });

    it('supports reset values and unknown filters', () => {
        expect(filterJobs(jobs).map((job) => job.slug))
            .toEqual(['frontend', 'finance', 'research']);
        expect(filterJobs(jobs, { department: '', location: '' }))
            .toHaveLength(3);
        expect(filterJobs(jobs, { department: 'Unknown', location: 'Nowhere' }))
            .toEqual([]);
    });

    it('does not mutate the input array', () => {
        const original = jobs.map((job) => job.slug);
        filterJobs(jobs, { department: 'Technology', location: 'Boston' });
        expect(jobs.map((job) => job.slug)).toEqual(original);
    });

    it('derives sorted unique departments and locations', () => {
        expect(getUniqueDepartments(jobs)).toEqual([
            'Finance',
            'Research',
            'Technology',
        ]);
        expect(getUniqueLocations(jobs)).toEqual([
            'Boston',
            'New York',
            'Remote',
        ]);
    });
});
