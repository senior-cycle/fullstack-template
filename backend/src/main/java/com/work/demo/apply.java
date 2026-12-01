package com.work.demo;

import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.math.BigDecimal;

@RestController
public class apply {
    public double freeze = 0, frozen = 1000, all = 1000;
    public int num = 0;
    //public Nailong New;
    //public String wait = "待审批"; String not = "驳回"; String ye = "已批准";
    public Map<String, Nailong> apply = new HashMap<>();

    public record Nailong(String name, String cls, String id, double money, String reason) {
    }

    public record trueMoneyAndno(String no, double trueMoney, String why) {
    }

    @PostMapping("/apply")
    public Map<String, Object> submit(@RequestBody Nailong n) {
        System.out.println(n);
        if (n.money <= 0) {
            return Map.of("ok", false, "message", "金额必须大于 0");
        } else if (BigDecimal.valueOf(n.money).scale() > 2) {
            return Map.of("ok", false, "message", "金额最多两位小数");
            /*dsh干的*/
        } else {
            freeze += n.money;
            frozen -= n.money;
            if (frozen < 0) {
                return Map.of("worn", true);
            } else {
                System.out.println("被冻结资金：" + freeze + " , 可调用资金：" + frozen + "总金额：" + all);
                String no = "KSKBL" + (++num);
                apply.put(no, n);
                return Map.of("ok", true, "num", no);
            }
        }
    }

    //修改可用金额
    public record password(String password) {
    }

    @PostMapping("/confire")
    public Map<String, Object> submit(@RequestBody password p) {
        if ("1145141919810".equals(p.password())){
            return Map.of("ok",1);
        }else return Map.of("ok","qwq");
    }


    //让其他页面拿信息
    public Map<String, String> statusMap = new HashMap<>();   // 单号 → 状态

    @GetMapping("/nailong")
    public List<Map<String, Object>> mem() {
        List<Map<String, Object>> rows = new ArrayList<>();
        for (Map.Entry<String, Nailong> e : apply.entrySet()) {
            Map<String, Object> row = new HashMap<>();
            row.put("no", e.getKey());
            row.put("name", e.getValue().name());
            row.put("cls", e.getValue().cls());
            row.put("id", e.getValue().id());
            row.put("money", e.getValue().money());
            row.put("reason", e.getValue().reason());
            row.put("status", statusMap.getOrDefault(e.getKey(), "待审查"));
            rows.add(row);
        }
        return rows;
    }

    record Audit(String no, String decision, double trueMoney, String why) {
    }

    @PostMapping("/audit")
    public Map<String, Object> audit(@RequestBody Audit a) {
        if (!apply.containsKey(a.no())) {
            return Map.of("ok", false, "message", "查无此单");
        }
        if ("pass".equals(a.decision())) {
            statusMap.put(a.no(), "已批准");
            all -= a.trueMoney;
            frozen += (apply.get(a.no()).money() - a.trueMoney);
            freeze -= apply.get(a.no()).money();
            System.out.println(all + "   " + frozen + "  " + freeze);
            return Map.of("ok", true, "message", "已批准");
        } else {
            statusMap.put(a.no(), "已驳回：" + a.why());
            return Map.of("ok", true, "message", "已驳回");
        }
    }
    //查询状态
    @GetMapping("/nailong/{no}")
    public Map<String, Object> one(@PathVariable String no) {
        Nailong n = apply.get(no);
        if (n == null) {
            return Map.of("ok", false, "message", "查无此单");
        }
        Map<String, Object> row = new HashMap<>();
        row.put("no", no);
        row.put("name", n.name());
        row.put("cls", n.cls());
        row.put("id", n.id());
        row.put("money", n.money());
        row.put("reason", n.reason());
        row.put("status", statusMap.getOrDefault(no, "待审查"));
        return row;
    }
}
       /* @PostMapping("/find")
        //查询单号目前没用到
        public Map<String, Object> submit (@RequestBody trueMoneyAndno x){
            Nailong n = apply.get(x.no());

            if (x.trueMoney != 0) {
                all -= x.trueMoney;
                freeze = frozen = 0;
                System.out.println("被冻结资金：" + freeze + " , 可调用资金：" + all + "总金额：" + all);
                return Map.of("nb666", "0");
            } else {
                freeze = 0;
                frozen = 0;
                System.out.println("被冻结资金：" + freeze + " , 可调用资金：" + all + "总金额：" + all);
                System.out.println("收到：" + x);
                return Map.of("why", "已驳回，理由：" + x.why);
            }*/


//?  front send two m to there  X；
//目前只能有一条申请