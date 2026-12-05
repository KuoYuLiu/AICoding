import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long bal = sc.nextLong();
        int q = sc.nextInt(), count = 0, reward = 0;
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            long x = sc.nextLong();
            if (cmd.equals("top")) {
                if (x > 10000) System.out.println("limit");
                else bal += x;
            } else if (bal < x) {
                System.out.println("fail");
            } else {
                bal -= x;
                count++;
                if (count % 5 == 0) {
                    bal += 10;
                    reward += 10;
                }
            }
        }
        System.out.println(bal + " " + count + " " + reward);
    }
}
