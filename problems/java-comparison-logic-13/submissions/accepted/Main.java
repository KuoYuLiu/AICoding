import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        boolean p = sc.nextInt() == 1, q = sc.nextInt() == 1;
        boolean r1 = !(p && q), r2 = !p || !q, r3 = !(p || q), r4 = !p && !q;
        System.out.println((r1 ? 1 : 0) + "\n" + (r2 ? 1 : 0) + "\n" + (r3 ? 1 : 0) + "\n" + (r4 ? 1 : 0));
        System.out.println(r1 == r2 && r3 == r4 ? "yes" : "no");
    }
}
