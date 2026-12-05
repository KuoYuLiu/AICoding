import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int w = sc.nextInt(), d = sc.nextInt();
        System.out.println("Su Mo Tu We Th Fr Sa");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < w; i++) sb.append("   ");
        for (int day = 1; day <= d; day++) {
            int col = (w + day - 1) % 7;
            sb.append(String.format("%2d", day));
            if (col == 6 || day == d) {
                System.out.println(sb);
                sb.setLength(0);
            } else {
                sb.append(' ');
            }
        }
    }
}
