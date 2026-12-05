import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Map<String, Long> vars = new HashMap<>();
        while (true) {
            String cmd = sc.next();
            if (cmd.equals("quit")) break;
            String name = sc.next();
            if (cmd.equals("set")) vars.put(name, sc.nextLong());
            else if (cmd.equals("add")) vars.put(name, vars.getOrDefault(name, 0L) + sc.nextLong());
            else System.out.println(vars.containsKey(name) ? String.valueOf(vars.get(name)) : "undefined");
        }
    }
}
