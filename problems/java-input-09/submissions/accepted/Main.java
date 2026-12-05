import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split(",");
        long sum = 0, best = Long.MIN_VALUE;
        for (String part : parts) {
            long v = Long.parseLong(part);
            sum += v;
            best = Math.max(best, v);
        }
        System.out.println(parts.length + " " + sum + " " + best);
    }
}
