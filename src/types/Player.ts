export interface Player {
    id?: number
    name: string
    nationality: string
    club: string
    birthdate: string
    height: number | null
    position: string
    preferredFoot: string
    speed10m: number | null
    speed30m: number | null
    masTest: number | null
    goals: number
    assists: number
}
