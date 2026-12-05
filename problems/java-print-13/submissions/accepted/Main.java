import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println("Name      Avg  Grade");
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
            double avg = (a + b + c) / 3.0;
            char g = avg >= 90 ? 'A' : avg >= 80 ? 'B' : avg >= 70 ? 'C' : 'F';
            System.out.printf("%-10s%5.1f %c%n", name, avg, g);
        }
    }
}
