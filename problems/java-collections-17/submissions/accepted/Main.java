import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long k = sc.nextLong(), s = 0, count = 0;
        HashMap<Long, Long> seen = new HashMap<>();
        seen.put(0L, 1L);
        for (int i = 0; i < n; i++) {
            s += sc.nextLong();
            count += seen.getOrDefault(s - k, 0L);
            seen.merge(s, 1L, Long::sum);
        }
        System.out.println(count);
    }
}
