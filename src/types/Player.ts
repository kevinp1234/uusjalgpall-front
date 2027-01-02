export interface PlayerRecord {
    id?: number
    recordDate: string
    speed10m: number | null
    speed30m: number | null
    masTest: number | null
    minutesPlayed: number
    goals: number
    assists: number
    totalPoints?: number
}

export interface Player {
    id?: number
    name: string
    nationality: string
    club: string
    birthdate: string
    age?: number
    height: number | null
    position: string
    preferredFoot: string
    updatedAt?: string | null
    latestRecord?: PlayerRecord | null
    records?: PlayerRecord[]
    imageUrl?: string | null

}

