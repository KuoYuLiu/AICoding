import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        String[] w = new String[n];
        for (int i = 0; i < n; i++) w[i] = sc.next();
        Arrays.sort(w, (a, b) -> a.length() != b.length() ? a.length() - b.length() : a.compareTo(b));
        for (String s : w) System.out.println(s);
    }
}
