import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        boolean[] comp = new boolean[n + 1];
        int[] primes = new int[n + 1];
        int m = 0;
        for (int i = 2; i <= n; i++) {
            if (comp[i]) continue;
            primes[m++] = i;
            for (long j = (long) i * i; j <= n; j += i) comp[(int) j] = true;
        }
        System.out.println(m);
        StringBuilder sb = new StringBuilder();
        for (int i = Math.max(0, m - 5); i < m; i++) sb.append(primes[i]).append(i + 1 < m ? " " : "");
        System.out.println(sb);
    }
}
