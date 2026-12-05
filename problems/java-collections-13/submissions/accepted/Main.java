import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        TreeMap<String, Long> stock = new TreeMap<>();
        while (true) {
            String op = sc.next();
            if (op.equals("end")) break;
            String item = sc.next();
            long have = stock.getOrDefault(item, 0L);
            if (op.equals("query")) {
                System.out.println(have);
                continue;
            }
            long qty = sc.nextLong();
            if (op.equals("add")) stock.put(item, have + qty);
            else if (have < qty) System.out.println("not enough " + item);
            else stock.put(item, have - qty);
        }
        boolean any = false;
        for (Map.Entry<String, Long> e : stock.entrySet())
            if (e.getValue() > 0) {
                System.out.println(e.getKey() + " " + e.getValue());
                any = true;
            }
        if (!any) System.out.println("empty");
    }
}
