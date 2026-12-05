import java.util.*;

public class Main {
    static ArrayList<Integer> scores = new ArrayList<>();

    static void add(int x) {
        scores.add(x);
    }

    static void removeAt(int i) {
        if (i < 1 || i > scores.size()) System.out.println("invalid");
        else scores.remove(i - 1);
    }

    static void printAll() {
        StringBuilder sb = new StringBuilder();
        for (int x : scores) sb.append(sb.length() > 0 ? " " : "").append(x);
        System.out.println(scores.isEmpty() ? "empty" : sb.toString());
    }

    static void stats() {
        if (scores.isEmpty()) {
            System.out.println("empty");
            return;
        }
        int hi = scores.get(0), lo = scores.get(0), sum = 0;
        for (int x : scores) {
            hi = Math.max(hi, x);
            lo = Math.min(lo, x);
            sum += x;
        }
        System.out.printf("%d %d %.2f%n", hi, lo, (double) sum / scores.size());
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int k = 0; k < q; k++) {
            String cmd = sc.next();
            if (cmd.equals("add")) add(sc.nextInt());
            else if (cmd.equals("del")) removeAt(sc.nextInt());
            else if (cmd.equals("list")) printAll();
            else stats();
        }
    }
}
