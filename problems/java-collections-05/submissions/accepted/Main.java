import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        HashSet<Integer> seen = new HashSet<>();
        for (int i = 1; i <= n; i++) {
            int x = sc.nextInt();
            if (!seen.add(x)) {
                System.out.println(x + " " + i);
                return;
            }
        }
        System.out.println("none");
    }
}
