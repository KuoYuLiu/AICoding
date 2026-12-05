import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        PrintWriter out = new PrintWriter(new FileWriter("scores.txt"));
        for (int i = 0; i < n; i++) out.println(sc.next() + " " + sc.nextInt());
        out.close();
        BufferedReader in = new BufferedReader(new FileReader("scores.txt"));
        int count = 0, sum = 0;
        String line;
        while ((line = in.readLine()) != null) {
            String[] p = line.split(" ");
            int score = Integer.parseInt(p[1]);
            if (score >= 60) System.out.println(p[0]);
            sum += score;
            count++;
        }
        in.close();
        System.out.printf("%.1f%n", (double) sum / count);
    }
}
