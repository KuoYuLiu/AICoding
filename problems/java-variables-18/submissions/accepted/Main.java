import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long g = sc.nextLong(), y = sc.nextLong(), r = sc.nextLong();
        int q = sc.nextInt();
        long cycle = g + y + r;
        for (int i = 0; i < q; i++) {
            long pos = sc.nextLong() % cycle;
            String color;
            long left;
            if (pos < g) { color = "GREEN"; left = g - pos; }
            else if (pos < g + y) { color = "YELLOW"; left = g + y - pos; }
            else { color = "RED"; left = cycle - pos; }
            System.out.println(color + " " + left);
        }
    }
}
