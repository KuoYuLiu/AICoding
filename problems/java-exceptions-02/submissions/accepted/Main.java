import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        long sum = 0;
        for (int i = 0; i < q; i++) {
            String s = sc.next();
            try {
                int v = Integer.parseInt(s);
                System.out.println(v);
                sum += v;
            } catch (NumberFormatException e) {
                System.out.println("not a number: " + s);
            }
        }
        System.out.println(sum);
    }
}
