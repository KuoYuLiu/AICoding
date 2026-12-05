import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        PrintWriter out = new PrintWriter(new FileWriter("grades.csv"));
        for (int i = 0; i < n; i++) out.println(sc.next());
        out.close();
        BufferedReader in = new BufferedReader(new FileReader("grades.csv"));
        PrintWriter rep = new PrintWriter(new FileWriter("report.txt"));
        String line;
        while ((line = in.readLine()) != null) {
            String[] f = line.split(",");
            int total = 0;
            for (int i = 1; i < f.length; i++) total += Integer.parseInt(f[i]);
            rep.println(f[0] + " " + total);
        }
        in.close();
        rep.close();
        BufferedReader back = new BufferedReader(new FileReader("report.txt"));
        String top = "";
        int best = -1;
        while ((line = back.readLine()) != null) {
            System.out.println(line);
            String[] p = line.split(" ");
            int total = Integer.parseInt(p[1]);
            if (total > best) {
                best = total;
                top = p[0];
            }
        }
        back.close();
        System.out.println("top: " + top);
    }
}
