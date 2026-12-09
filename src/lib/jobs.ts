/**
 * Pure, side-effect-free helpers for working with job postings.
 *
 * These operate on plain `Job[]` arrays (already loaded from the content
 * collection by the calling page) so they can be unit tested without the Astro
 * content runtime or a database.
 */
import type { Job } from '../types/job';

export interface JobFilters {
    department?: string;
    location?: string;
}

/** Return jobs sorted by posted date, newest first (does not mutate input). */
export function sortByNewest(jobs: Job[]): Job[] {
    return [...jobs].sort(
        (a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime(),
    );
}

/**
 * Format an ISO-8601 date as a human-readable posted date,
 * e.g. "January 5, 2027". Falls back to the raw value if unparseable.
 */
export function formatPostedDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
}

/** Return unique departments in alphabetical order without mutating the input. */
export function getUniqueDepartments(jobs: Job[]): string[] {
    return [...new Set(jobs.map((job) => job.department))].sort((a, b) =>
        a.localeCompare(b),
    );
}

/** Return unique locations in alphabetical order without mutating the input. */
export function getUniqueLocations(jobs: Job[]): string[] {
    return [...new Set(jobs.map((job) => job.location))].sort((a, b) =>
        a.localeCompare(b),
    );
}

export function getDepartments(jobs: Job[]): string[] {
    return getUniqueDepartments(jobs);
}

export function getLocations(jobs: Job[]): string[] {
    return getUniqueLocations(jobs);
}

/** Filter by department only. */
export function filterJobsByDepartment(jobs: Job[], department: string): Job[] {
    if (!department) {
        return [...jobs];
    }
    return jobs.filter((job) => job.department === department);
}

/** Filter by location only. */
export function filterJobsByLocation(jobs: Job[], location: string): Job[] {
    if (!location) {
        return [...jobs];
    }
    return jobs.filter((job) => job.location === location);
}

export function filterByDepartment(jobs: Job[], department: string): Job[] {
    return filterJobsByDepartment(jobs, department);
}

export function filterByLocation(jobs: Job[], location: string): Job[] {
    return filterJobsByLocation(jobs, location);
}

/**
 * Filter jobs by department and location. Each selected criterion is optional;
 * when both are selected, jobs matching either criterion are returned.
 */
export function filterJobs(
    jobs: Job[],
    departmentOrFilters: string | JobFilters = {},
    location = '',
): Job[] {
    const filters =
        typeof departmentOrFilters === 'string'
            ? { department: departmentOrFilters, location }
            : departmentOrFilters;
    const department = filters.department?.trim() ?? '';
    const selectedLocation = filters.location?.trim() ?? '';

    if (!department && !selectedLocation) {
        return [...jobs];
    }
    if (!department) {
        return filterJobsByLocation(jobs, selectedLocation);
    }
    if (!selectedLocation) {
        return filterJobsByDepartment(jobs, department);
    }

    return jobs.filter(
        (job) =>
            job.department === department ||
            job.location === selectedLocation,
    );
}
