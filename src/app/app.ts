import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-root',
  imports:   [FormsModule,
  CommonModule, 
  ReactiveFormsModule,
  NgxPaginationModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  //instanciar a biblioteca HTTP CLIENT
  http = inject(HttpClient);
  // ctrl+. para importar do angular o inject e o httpclient

  //variavel para guardar o endereco da aplicacao backend
  apiUrl = "http://localhost:8081/api/clientes";

  //variaveis para amazenar os clientes obtidos da API
  //signal consegue compartilhar no html as informações armazenadas
  clientes = signal<any[]>([]); //array lista de objetos
  //variavel para armazenar a mensagem que sera exibida na pagina HTML
  mensagem = signal<string>('');

  //varivel para guardar o numero da pagina acessada
  pagina: number = 1;

  //minha variavel para ler o registro de um cliente
  cliente = signal<string>('');

//declaracao simples para receber apenas um nome da API
  //  nome=signal<string>("");

  //criando um objeto para captuar o formulario
  formCadastro = new FormGroup({
    nome: new FormControl(""),
    email: new FormControl(""),
    telefone: new FormControl(""),
    tipo: new FormControl("")
  });

  //criando um objeto para capturar o formulario de edicao
  formEdicao = new FormGroup({
    id : new FormControl(''), //guardar o id do cliente
    nome: new FormControl(""),
    email: new FormControl(""),
    telefone: new FormControl(""),
    tipo: new FormControl("")
  });


  //funcao reservada do angular para exectuar a pagina quando abrir
  ngOnInit() {
    //alert("Teste");
    //chmar o servido da API para consulta de clientes
    this.http.get(this.apiUrl + "/consultar?pesquisa=ATIVO")
    .subscribe((response) => {
      // console.log(response);
      //guardar a listagem obtida de clientes
      this.clientes.set(response as any[]);
    });
  }

  //funcao que ira enviar os dados capturados do formulario para a API do backend
  //esta funcao sera chamada quando o usuario clicar no botao submit do formulario
  cadastrar() {

    //console.log(this.formulario.value);
    //para ver se os campos estão sendo capturados entrar no navegador e inspecionar console >
   
    //capturar os campos do formulario
    const form = this.formCadastro.value;

    //pega variáveis isoladas do formulario
    //montar os dados que serao enviados para a API
//    const params = new HttpParams()
 //     .set('nome', form.nome!)
 //     .set('email', form.email!)
 //     .set('telefone', form.telefone!)
 //     .set('tipo', form.tipo!);

  
    //enviar os dados para nossa API
    // estava assim antes de enviar o formulario 
    //    this.http.post("http://localhost:8080/api/clientes/criar", null, {params: params, responseType: 'text' })

    this.http.post(this.apiUrl + "/criar", form, { responseType: 'text' })
    .subscribe((response) => { //capturando a respostaa da API
//      alert(response); //exibir a mensagem obtida da API
      this.mensagem.set(response); //exibir a mensagem obtida da API
      this.formCadastro.reset(); //limpar os campos do formulario
      this.ngOnInit(); //recarregando a consulta para mostrar o novo cadastrado
    });
  }

//funcao para receber o id do cliente selecionado para excluir
//fazer uma chamada do endpoint de exclusao
excluir(id: number, nome: string) {
  if(confirm('Deeseja realmente excluir o cliente selecionado?')){
// a API retorna mensagem tem que referenciar { responseType: 'text' }
    this.http.delete(this.apiUrl + "/excluir/" + id, { responseType: 'text' })
      .subscribe((Response) => {
        this.mensagem.set(Response + " --> " + nome); //exibir a mensagem obtida da API
        this.ngOnInit(); //executando a consulta novamente
      })
  }
}

//funcao para bsucar os dados do cliente na API atraves do ID
obterDados(id: number) {

  this.formEdicao.reset(); //limpa o formulario

  //fazendo uma chamada na API para consultar 1 cliente atraves do ID
  this.http.get(this.apiUrl  + "/obter/" + id )
  .subscribe((response: any) =>  //tá dizendo que ele é um objeto 'any'
    {
      //preencher o formulario de edicao com os dados do cliente
      this.formEdicao.patchValue({

            id: response.id,
            nome: response.nome,
            email: response.email,
            telefone: response.telefone,
            tipo: response.tipo

      })


  
    });


}

//funcao para atualizar os dados do cliente na API
atualizar() {

  //pegando o ID do cliente que sera atualizado
  const id = this.formEdicao.value.id;

  //fazendo uma requisicao HTTP PUT para o endpoint de edicao da API de clientes
  this.http.put(this.apiUrl + "/atualizar/" + id, this.formEdicao.value, { responseType: 'text' })
  .subscribe((response) => { 
    this.mensagem.set(response + " --> " + this.formEdicao.value.nome); //exibir mensagem na pagina
    this.ngOnInit();
  });
}

 //função auxiliar para o componente de paginação
    pageChange(event: any) {
      this.pagina = event;
    }

  }
