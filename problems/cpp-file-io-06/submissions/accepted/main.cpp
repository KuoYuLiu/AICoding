#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <fstream>
#include <sstream>
#include <map>
#include <cctype>
using namespace std;

int main() {
    string text;
    getline(cin, text);
    {
        ofstream out("src.txt");
        out << text << "\n";
    }
    ifstream in("src.txt");
    ofstream out("dst.txt");
    char c;
    int count = 0;
    while (in.get(c)) {
        out.put(toupper(c));
        count++;
    }
    in.close();
    out.close();
    ifstream back("dst.txt");
    string line;
    getline(back, line);
    cout << line << "\n" << count << "\n";
    return 0;
}
