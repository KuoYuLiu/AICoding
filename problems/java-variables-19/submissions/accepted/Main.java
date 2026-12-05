import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int w = sc.nextInt(), q = sc.nextInt(), floor = 1, load = 0, moved = 0;
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            int x = sc.nextInt();
            if (cmd.equals("in")) {
                if (load + x > w) System.out.println("overweight");
                else load += x;
            } else if (cmd.equals("out")) {
                load -= x;
            } else {
                moved += Math.abs(x - floor);
                floor = x;
            }
        }
        System.out.println(floor + " " + load + " " + moved);
    }
}
