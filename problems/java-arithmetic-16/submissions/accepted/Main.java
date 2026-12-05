import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long[] u = new long[3], v = new long[3];
        for (int i = 0; i < 3; i++) u[i] = sc.nextLong();
        for (int i = 0; i < 3; i++) v[i] = sc.nextLong();
        System.out.println((u[0] + v[0]) + " " + (u[1] + v[1]) + " " + (u[2] + v[2]));
        long dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
        System.out.println(dot);
        System.out.println((u[1] * v[2] - u[2] * v[1]) + " " + (u[2] * v[0] - u[0] * v[2]) + " " + (u[0] * v[1] - u[1] * v[0]));
        double lu = Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]), lv = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        if (lu == 0 || lv == 0) System.out.println("undefined");
        else {
            double c = Math.max(-1.0, Math.min(1.0, dot / (lu * lv)));
            System.out.printf("%.2f%n", Math.toDegrees(Math.acos(c)));
        }
    }
}
