document.getElementById('queren').onclick = async function () {
    const mima = document.getElementById('mima').value.trim()

    const res = await fetch('/confire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: mima })
    })
    const feedback = await res.json()
    const box = document.getElementById('114')

    if (feedback.ok) {
        box.innerHTML = `
            <a href="/html/search.html">查看申请列表</a><br>
            <a href="/html/progress.html">查询订单状态</a>
        `
    } else {
        box.innerHTML = `<h1>密码错误</h1>`
    }
}
