import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int opt, score = 0;
        do {
            opt = sc.nextInt();
            if (opt == 1) score += 10;
            else if (opt == 2) score = Math.max(0, score - 5);
            else if (opt == 3) System.out.println(score);
        } while (opt != 0);
        System.out.println("bye " + score);
    }
}
