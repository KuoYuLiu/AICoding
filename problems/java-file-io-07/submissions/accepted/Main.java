import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = Integer.parseInt(sc.nextLine().trim());
        PrintWriter out = new PrintWriter(new FileWriter("text.txt"));
        for (int i = 0; i < n; i++) out.println(sc.nextLine());
        out.close();
        BufferedReader in = new BufferedReader(new FileReader("text.txt"));
        int lineCount = 0, words = 0, chars = 0;
        String line;
        while ((line = in.readLine()) != null) {
            lineCount++;
            chars += line.length();
            for (String w : line.trim().split("\\s+"))
                if (!w.isEmpty()) words++;
        }
        in.close();
        System.out.println(lineCount + " " + words + " " + chars);
    }
}
