import java.util.*;

public class Main {
    static TreeMap<String, Integer> conf = new TreeMap<>();

    static void parseLine(String line, int no) {
        int k = line.indexOf('=');
        if (k < 0) throw new IllegalArgumentException("line " + no + ": missing =");
        try {
            conf.put(line.substring(0, k), Integer.parseInt(line.substring(k + 1)));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("line " + no + ": bad value");
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 1; i <= n; i++) {
            try {
                parseLine(sc.next(), i);
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
        }
        long sum = 0;
        for (Map.Entry<String, Integer> e : conf.entrySet()) {
            System.out.println(e.getKey() + "=" + e.getValue());
            sum += e.getValue();
        }
        System.out.println(sum);
    }
}
