import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        HashSet<Integer> s = new HashSet<>();
        for (int i = 0; i < n; i++) s.add(sc.nextInt());
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) System.out.println(s.contains(sc.nextInt()) ? "yes" : "no");
    }
}
