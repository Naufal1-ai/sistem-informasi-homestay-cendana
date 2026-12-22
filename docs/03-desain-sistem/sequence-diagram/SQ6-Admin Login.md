## SQ6 – Admin Login
 
```mermaid
sequenceDiagram
    actor Admin
    participant Form as Form Login
    participant Akun as AkunAdmin
    participant Dashboard as Halaman Dashboard Admin
 
    Admin->>Form: isi username dan password()
    Admin->>Form: klik login()
    Form->>Akun: verifikasiKredensial(username, password)
 
    alt Kredensial valid
        Akun-->>Form: login berhasil
        Form->>Dashboard: tampilkanDashboard()
        Dashboard-->>Admin: tampil dashboard admin
    else Kredensial tidak valid
        Akun-->>Form: login gagal
        Form-->>Admin: tampil pesan username atau password salah
    end
```
