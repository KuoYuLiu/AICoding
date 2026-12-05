import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] cnt = new int[7];
        for (int i = 0; i < n; i++) cnt[sc.nextInt()]++;
        for (int d = 1; d <= 6; d++) System.out.println(d + ": " + cnt[d]);
    }
}
