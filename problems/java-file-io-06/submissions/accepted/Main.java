import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        String text = sc.nextLine();
        PrintWriter w = new PrintWriter(new FileWriter("src.txt"));
        w.print(text + "\n");
        w.close();
        FileReader in = new FileReader("src.txt");
        FileWriter out = new FileWriter("dst.txt");
        int c, count = 0;
        while ((c = in.read()) != -1) {
            out.write(Character.toUpperCase((char) c));
            count++;
        }
        in.close();
        out.close();
        BufferedReader back = new BufferedReader(new FileReader("dst.txt"));
        System.out.println(back.readLine());
        back.close();
        System.out.println(count);
    }
}
