import java.util.*;
import java.io.*;

public class Main {
    static void writeNumbers(Scanner sc, String name) throws IOException {
        int count = sc.nextInt();
        PrintWriter out = new PrintWriter(new FileWriter(name));
        for (int i = 0; i < count; i++) out.println(sc.nextInt());
        out.close();
    }

    static Integer next(BufferedReader r) throws IOException {
        String line = r.readLine();
        return line == null ? null : Integer.valueOf(line.trim());
    }

    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        writeNumbers(sc, "a.txt");
        writeNumbers(sc, "b.txt");
        BufferedReader a = new BufferedReader(new FileReader("a.txt")), b = new BufferedReader(new FileReader("b.txt"));
        PrintWriter c = new PrintWriter(new FileWriter("c.txt"));
        Integer x = next(a), y = next(b);
        while (x != null || y != null) {
            if (y == null || (x != null && x <= y)) {
                c.println(x);
                x = next(a);
            } else {
                c.println(y);
                y = next(b);
            }
        }
        a.close();
        b.close();
        c.close();
        BufferedReader in = new BufferedReader(new FileReader("c.txt"));
        StringBuilder sb = new StringBuilder();
        String line;
        while ((line = in.readLine()) != null) sb.append(sb.length() > 0 ? " " : "").append(line);
        in.close();
        System.out.println(sb);
    }
}
