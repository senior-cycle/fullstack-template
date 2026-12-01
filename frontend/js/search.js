async function mem() {
    const res = await fetch('/nailong')
    const rows = await res.json()

    let html = `<table>
        <tr><th>单号</th><th>姓名</th><th>班级</th><th>学号</th><th>金额</th><th>状态</th><th>操作</th></tr>`

    for (const m of rows) {
        html += `<tr>
            <td>${m.no}</td>
            <td>${m.name}</td>
            <td>${m.cls}</td>
            <td>${m.id}</td>
            <td>${m.money}</td>
            <td>${m.status}</td>
            <td>
                <button type="button" onclick="approve('${m.no}')">给了</button>
                <button type="button" onclick="reject('${m.no}')">不给</button>
            </td>
        </tr>`
    }

    html += `</table>`
    document.getElementById('message').innerHTML = html
}

async function approve(no) {
    const trueMoney = +prompt('给多少')
    const res = await fetch('/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ no: no, decision: 'pass', trueMoney: trueMoney, why: '' })
    })
    const data = await res.json()
    if (data.ok) mem()
}

async function reject(no) {
    const reason = prompt('驳回原因')
    if (reason === null) return

    const res = await fetch('/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ no: no, decision: 'reject', trueMoney: 0, why: reason })
    })
    await res.json()
    mem()
}

mem()
