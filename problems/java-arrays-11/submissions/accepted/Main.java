import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        boolean[] seen = new boolean[n + 1];
        for (int i = 0; i < n - 1; i++) seen[sc.nextInt()] = true;
        for (int v = 1; v <= n; v++)
            if (!seen[v]) System.out.println(v);
    }
}
