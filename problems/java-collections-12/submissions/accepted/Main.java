import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long k = sc.nextLong();
        HashMap<Long, Integer> first = new HashMap<>();
        for (int j = 1; j <= n; j++) {
            long x = sc.nextLong();
            if (first.containsKey(k - x)) {
                System.out.println(first.get(k - x) + " " + j);
                return;
            }
            first.putIfAbsent(x, j);
        }
        System.out.println("none");
    }
}
