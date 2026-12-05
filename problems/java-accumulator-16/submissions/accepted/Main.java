import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), a = 0, b = 0, c = 0, d = 0, f = 0;
        for (int i = 0; i < n; i++) {
            int s = sc.nextInt();
            if (s >= 90) a++;
            else if (s >= 80) b++;
            else if (s >= 70) c++;
            else if (s >= 60) d++;
            else f++;
        }
        System.out.println("A " + a + "\nB " + b + "\nC " + c + "\nD " + d + "\nF " + f);
    }
}
