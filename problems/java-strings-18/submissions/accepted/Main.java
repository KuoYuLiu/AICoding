import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        String[] w = new String[n];
        for (int i = 0; i < n; i++) w[i] = sc.next();
        Arrays.sort(w);
        for (String x : w) System.out.println(x);
    }
}
