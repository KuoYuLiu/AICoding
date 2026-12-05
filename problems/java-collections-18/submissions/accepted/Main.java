import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        HashMap<Integer, Integer> cnt = new HashMap<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            cnt.merge(a[i], 1, Integer::sum);
            if (i >= k) {
                int left = a[i - k];
                if (cnt.get(left) == 1) cnt.remove(left);
                else cnt.put(left, cnt.get(left) - 1);
            }
            if (i >= k - 1) sb.append(i >= k ? " " : "").append(cnt.size());
        }
        System.out.println(sb);
    }
}
