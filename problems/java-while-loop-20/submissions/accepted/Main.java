import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int p = sc.nextInt(), total = 0;
        while (total < p && sc.hasNextInt()) {
            total += sc.nextInt();
            System.out.println(total);
        }
        int change = total - p;
        if (change == 0) {
            System.out.println("exact");
            return;
        }
        int[] coins = {1000, 500, 100, 50, 10, 5, 1};
        List<String> parts = new ArrayList<>();
        for (int c : coins) {
            if (change >= c) {
                parts.add(c + "x" + change / c);
                change %= c;
            }
        }
        System.out.println(String.join(" ", parts));
    }
}
