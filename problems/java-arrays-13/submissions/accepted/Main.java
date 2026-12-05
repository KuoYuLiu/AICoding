import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] cnt = new int[1001];
        for (int i = 0; i < n; i++) cnt[sc.nextInt()]++;
        int best = 0;
        for (int v = 1; v <= 1000; v++)
            if (cnt[v] > cnt[best]) best = v;
        System.out.println(best + " " + cnt[best]);
    }
}
