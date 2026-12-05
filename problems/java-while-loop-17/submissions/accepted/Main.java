import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        boolean[] out = new boolean[n + 1];
        int left = n, pos = 0, count = 0;
        StringBuilder sb = new StringBuilder();
        while (left > 0) {
            pos = pos % n + 1;
            if (out[pos]) continue;
            if (++count == k) {
                out[pos] = true;
                if (sb.length() > 0) sb.append(' ');
                sb.append(pos);
                left--;
                count = 0;
            }
        }
        System.out.println(sb);
    }
}
