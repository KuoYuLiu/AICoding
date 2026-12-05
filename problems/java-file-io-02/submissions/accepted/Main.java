import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        PrintWriter out = new PrintWriter(new FileWriter("nums.txt"));
        for (int i = 0; i < n; i++) out.println(sc.nextLong());
        out.close();
        BufferedReader in = new BufferedReader(new FileReader("nums.txt"));
        long sum = 0;
        String line;
        while ((line = in.readLine()) != null) sum += Long.parseLong(line.trim());
        in.close();
        System.out.println(sum);
    }
}
