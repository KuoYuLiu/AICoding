import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = Integer.parseInt(sc.nextLine().trim());
        PrintWriter out = new PrintWriter(new FileWriter("diary.txt"));
        for (int i = 0; i < n; i++) out.println(sc.nextLine());
        out.close();
        BufferedReader in = new BufferedReader(new FileReader("diary.txt"));
        PrintWriter num = new PrintWriter(new FileWriter("numbered.txt"));
        String line;
        int no = 0;
        while ((line = in.readLine()) != null) {
            if (line.isEmpty()) num.println();
            else num.printf("%03d: %s%n", ++no, line);
        }
        in.close();
        num.close();
        BufferedReader back = new BufferedReader(new FileReader("numbered.txt"));
        while ((line = back.readLine()) != null) System.out.println(line);
        back.close();
    }
}
