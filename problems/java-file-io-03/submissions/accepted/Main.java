import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = Integer.parseInt(sc.nextLine().trim());
        for (int i = 0; i < n; i++) {
            PrintWriter out = new PrintWriter(new FileWriter("log.txt", true));
            out.println(sc.nextLine());
            out.close();
        }
        BufferedReader in = new BufferedReader(new FileReader("log.txt"));
        int count = 0;
        String line;
        while ((line = in.readLine()) != null) {
            System.out.println(line);
            count++;
        }
        in.close();
        System.out.println(count);
    }
}
