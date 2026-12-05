import java.util.*;
import java.io.*;

public class Main {
    static int readBest() throws IOException {
        File f = new File("best.txt");
        if (!f.exists()) return 0;
        BufferedReader in = new BufferedReader(new FileReader(f));
        int best = Integer.parseInt(in.readLine().trim());
        in.close();
        return best;
    }

    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            int s = sc.nextInt(), best = readBest();
            if (s > best) {
                PrintWriter out = new PrintWriter(new FileWriter("best.txt"));
                out.println(s);
                out.close();
                System.out.println("new record " + s);
            } else {
                System.out.println("keep " + best);
            }
        }
    }
}
