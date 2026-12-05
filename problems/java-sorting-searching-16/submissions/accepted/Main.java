import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        Arrays.sort(a);
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i < n; i++)
            if (a[i] == a[i - 1] && (i == 1 || a[i - 1] != a[i - 2])) sb.append(sb.length() > 0 ? " " : "").append(a[i]);
        System.out.println(sb.length() == 0 ? "none" : sb.toString());
    }
}
