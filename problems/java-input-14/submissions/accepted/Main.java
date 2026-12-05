import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String best = "";
        int count = 0, sum = 0, top = -1;
        while (true) {
            String name = sc.next();
            if (name.equals("END")) break;
            int score = sc.nextInt();
            count++;
            sum += score;
            if (score > top) {
                top = score;
                best = name;
            }
        }
        System.out.println(count);
        System.out.printf("%.1f%n", (double) sum / count);
        System.out.println(best);
    }
}
