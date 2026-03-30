import { format } from 'date-fns'
/* @refresh reload */
import { Component, For, Match, Switch, createResource, createSignal, onMount } from 'solid-js'
import { render } from 'solid-js/web'
import { Bookmark } from './api'
import './index.css'

const Main: Component = () => {
    const [bookmarks, { refetch }] = createResource<Bookmark[]>(async () => {
        const response = await fetch('/bookmark')
        return response.json()
    })
    const [addBookmarkInput, setAddBookmarkInput] = createSignal('')

    const addBookmark = async (e: Event) => {
        e.preventDefault()
        await fetch('/bookmark', { method: 'POST', body: JSON.stringify({ url: addBookmarkInput() }) })
        refetch()
        setAddBookmarkInput('')
    }

    onMount(async () => {})

    return (
        <>
            <form class="add" onSubmit={addBookmark}>
                <input type="text" value={addBookmarkInput()} onInput={e => setAddBookmarkInput(e.target.value)} />
                <button type="submit">Add</button>
            </form>
            <Switch>
                <Match when={bookmarks()}>
                    <table>
                        <tbody>
                            <For each={bookmarks()!}>
                                {bookmark => (
                                    <tr>
                                        <td>
                                            <a href={bookmark.url}>{bookmark.url}</a>
                                        </td>
                                        <td>{format(new Date(bookmark.created), 'yyyy-MM-dd HH:mm')}</td>
                                    </tr>
                                )}
                            </For>
                        </tbody>
                    </table>
                </Match>
                <Match when={true}>
                    <span>loading...</span>
                </Match>
            </Switch>
        </>
    )
}

render(() => <Main />, document.getElementById('root')!)
