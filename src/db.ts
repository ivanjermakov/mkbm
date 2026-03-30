import { Database, open } from 'sqlite'
import sqlite3 from 'sqlite3'
import { Bookmark } from './api'
import { debug } from './log'

export const sql = String.raw

export let db: Database

export const initDb = async (): Promise<Database> => {
    const db_ = await open({ filename: 'database.db', driver: sqlite3.Database })
    db = new Proxy(db_, {
        get: (target, key) => {
            const ret = (<any>target)[key]
            if (typeof ret !== 'function') return ret

            const start = performance.now()
            return (...args: any[]) => {
                const queryMethods = ['run', 'exec', 'all']
                if (queryMethods.includes(<string>key)) {
                    debug('query', args[0], 'with args', args.slice(1))
                }
                const result = Reflect.apply(ret, db_, args)
                if (queryMethods.includes(<string>key)) {
                    const end = performance.now()
                    debug(`query took ${(end - start).toFixed(2)}ms`)
                }
                return result
            }
        }
    })
    db.on('close', () => debug('db close'))
    await db.exec(sql`pragma journal_mode = WAL`)

    await db.run(sql`create table if not exists Bookmark (
        url      TEXT     UNIQUE NOT NULL,
        created  INTEGER         NOT NULL
    )`)

    debug('initialized')
    return db
}

export const bookmarkSave = async (url: string) => {
    await db.run(sql`insert into Bookmark (url, created) values (?, ?)`, url, new Date().getTime())
}

export const bookmarkSelectAll = async (): Promise<Bookmark[]> => {
    return await db.all(sql`
        select * from Bookmark
        order by created desc
    `)
}
