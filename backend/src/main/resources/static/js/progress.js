document.getElementById('searchBtn').onclick = async function () {
    const no = document.getElementById('searchNo').value.trim()
    if (!no) return

    const res = await fetch('/nailong/' + encodeURIComponent(no))
    const m = await res.json()
    const box = document.getElementById('message')

    if (m.ok === false) {
        box.innerHTML = `<p>${m.message}</p>`
        return
    }

    box.innerHTML = `
        <table>
            <tr>
                <th>单号</th><th>姓名</th><th>班级</th>
                <th>学号</th><th>金额</th><th>状态</th>
            </tr>
            <tr>
                <td>${m.no}</td>
                <td>${m.name}</td>
                <td>${m.cls}</td>
                <td>${m.id}</td>
                <td>${m.money}</td>
                <td>${m.status}</td>
            </tr>
        </table>
    `
}
