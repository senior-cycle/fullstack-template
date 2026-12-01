document.getElementById('apply').addEventListener('submit', function handUp(x) {
    x.preventDefault()

    const moneyStr = document.getElementById('money').value.trim()
    if (!/^\d+(\.\d{1,2})?$/.test(moneyStr)) {
        document.getElementById('nailong666').innerHTML = '<p>金额最多两位小数</p>'
        return
    }

    const data = {
        name: document.getElementById('name').value.trim(),
        cls: document.getElementById('cls').value.trim(),
        id: document.getElementById('ID').value.trim(),
        money: Number(moneyStr),
        reason: document.getElementById('reason').value.trim()
    }

    const box = document.getElementById('nailong666')
    box.innerHTML = `
    <table>
        <tr><th>姓名</th><th>班级</th><th>学号</th><th>申请金额</th><th>原因</th></tr>
        <tr>
            <td>${data.name}</td>
            <td>${data.cls}</td>
            <td>${data.id}</td>
            <td>${data.money}</td>
            <td>${data.reason}</td>
        </tr>
    </table>
    <button type="button" id="buto">提交</button>
    `

    document.getElementById('buto').onclick = async function () {
        const res = await fetch('/apply', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        const result = await res.json()

        if (result.ok) {
            box.innerHTML = `<h1>你的申请已提交，待审核。单号：${result.num}</h1>`
        } else if (result.worn) {
            box.innerHTML = `<h1>资金不足，无法提交</h1>`
        } else {
            box.innerHTML = `<h1>${result.message || '提交失败'}</h1>`
        }
    }
})
